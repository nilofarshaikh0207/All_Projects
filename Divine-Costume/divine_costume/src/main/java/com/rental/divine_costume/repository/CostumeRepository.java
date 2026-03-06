package com.rental.divine_costume.repository;

import com.rental.divine_costume.entity.items.Costume;
import com.rental.divine_costume.entity.items.StatusEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Map;

public interface CostumeRepository extends JpaRepository<Costume, Long> {
       @Query("SELECT c.costumeVariant.id, COUNT(c) FROM Costume c WHERE c.costumeVariant.id IN :variantIds AND c.isDeleted = false GROUP BY c.costumeVariant.id")
       List<Object[]> countByCostumeVariantIdIn(@Param("variantIds") List<Long> variantIds);

       @Query("select coalesce(max(c.serialNumber), 0) from Costume c " +
                     "join c.costumeVariant v " +
                     "join v.category cat " +
                     "where lower(cat.categoryName) = lower(:categoryName) " +
                     "and lower(v.primaryColor) = lower(:primaryColor) " +
                     "and lower(coalesce(v.secondaryColor, '')) = lower(coalesce(:secondaryColor, '')) " +
                     "and lower(coalesce(v.tertiaryColor, '')) = lower(coalesce(:tertiaryColor, '')) " +
                     "and lower(c.size) = lower(:size)")
       Integer findMaxSerialNumber(
                     @Param("categoryName") String categoryName,
                     @Param("primaryColor") String primaryColor,
                     @Param("secondaryColor") String secondaryColor,
                     @Param("tertiaryColor") String tertiaryColor,
                     @Param("size") String size);

       // Inventory management queries with eager image loading
       @Query("SELECT DISTINCT c FROM Costume c " +
                     "JOIN FETCH c.costumeVariant v " +
                     "LEFT JOIN FETCH v.images " +
                     "JOIN v.category cat " +
                     "WHERE cat.id = :categoryId")
       List<Costume> findByCategoryId(@Param("categoryId") Long categoryId);

       @Query("SELECT DISTINCT c FROM Costume c " +
                     "JOIN FETCH c.costumeVariant v " +
                     "LEFT JOIN FETCH v.images " +
                     "WHERE v.id = :variantId")
       List<Costume> findByVariantId(@Param("variantId") Long variantId);

       @Query("SELECT DISTINCT c FROM Costume c " +
                     "JOIN FETCH c.costumeVariant v " +
                     "LEFT JOIN FETCH v.images " +
                     "WHERE v.id = :variantId AND c.size = :size")
       List<Costume> findByVariantIdAndSize(@Param("variantId") Long variantId, @Param("size") String size);

       @Query("SELECT DISTINCT c.size FROM Costume c " +
                     "JOIN c.costumeVariant v " +
                     "WHERE v.id = :variantId " +
                     "ORDER BY c.size")
       List<String> findDistinctSizesByVariantId(@Param("variantId") Long variantId);

       @Query("SELECT COUNT(c) FROM Costume c " +
                     "JOIN c.costumeVariant v " +
                     "WHERE v.id = :variantId AND c.size = :size AND c.status = 'AVAILABLE'")
       Long countAvailableByVariantIdAndSize(@Param("variantId") Long variantId, @Param("size") String size);

       @Query("SELECT DISTINCT c.size FROM Costume c ORDER BY c.size")
       List<String> findAllSizes();

       @Query("SELECT c FROM Costume c " +
                     "JOIN c.costumeVariant v " +
                     "JOIN v.category cat " +
                     "WHERE (:category IS NULL OR :category = '' OR cat.categoryName = :category) " +
                     "AND (:size IS NULL OR :size = '' OR c.size = :size) " +
                     "AND (:search IS NULL OR :search = '' " +
                     "    OR lower(cat.categoryName) LIKE lower(concat('%', :search, '%')) " +
                     "    OR lower(v.variantDescription) LIKE lower(concat('%', :search, '%')) " +
                     "    OR lower(v.style) LIKE lower(concat('%', :search, '%')) " +
                     "    OR lower(c.size) LIKE lower(concat('%', :search, '%'))) ")
       Page<Costume> findByFilters(
                     @Param("category") String category,
                     @Param("size") String size,
                     @Param("search") String search,
                     Pageable pageable);

    @Query(
            value = """
               select cs
               from Costume cs
               join cs.costumeVariant cv
               join cv.category c
               where c.isDeleted = false
               and cv.isDeleted = false
               and cs.isDeleted = false
               """,
            countQuery = """
               select count(cs)
               from Costume cs
               join cs.costumeVariant cv
               join cv.category c
               where c.isDeleted = false
               and cv.isDeleted = false
               and cs.isDeleted = false
               """
    )
    Page<Costume> findAllByIsDeletedFalse(Pageable pageable);

    @Query("select cs from Costume cs join cs.costumeVariant cv join cv.category c where c.isDeleted = false and cv.isDeleted = false and cs.isDeleted = false")
    List<Costume> findAllByIsDeletedFalse();

    Costume findTopBySizeAndCostumeVariant_IdOrderByIdDesc(String size, Long costumeVariantId);

    @Query("select cs from Costume cs join cs.costumeVariant cv join cv.category c where c.isDeleted = false and cv.isDeleted = false and cs.isDeleted = false and cs.id = :costumeId")
    Costume findByIdAndIsDeletedFalse(Long costumeId);

    @Query("select cs from Costume cs join cs.costumeVariant cv join cv.category c where c.isDeleted = false and cv.isDeleted = false and cs.isDeleted = true")
    List<Costume> findAllByIsDeletedTrue();

    @Query("select cs from Costume cs join cs.costumeVariant cv join cv.category c where c.isDeleted = false and cv.isDeleted = false and cs.isDeleted = false and cv.id = :variantId")
    List<Costume> findAllByCostumeVariantIdAndIsDeletedFalse(long variantId);

    Long countByIsDeletedFalse();
    Long countByStatusAndIsDeletedFalse(StatusEnum status);
    Long countByCostumeVariant_Category_IdAndIsDeletedFalse(Long categoryId);
    Long countByCostumeVariant_Category_IdAndStatusAndIsDeletedFalse(Long categoryId, StatusEnum status);
    Long countByCostumeVariant_IdAndIsDeletedFalse(Long variantId);
    Long countByCostumeVariant_IdAndStatusAndIsDeletedFalse(Long variantId, StatusEnum status);
    Long countBySizeAndIsDeletedFalse(String size);

    @Query("SELECT DISTINCT c.size FROM Costume c WHERE c.isDeleted = false ORDER BY c.size")
    List<String> findDistinctSizes();
    
    // Find deleted costume by ID for undelete operation
    Costume findByIdAndIsDeletedTrue(Long costumeId);
}
