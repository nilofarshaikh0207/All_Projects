import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

public class StudentDAO {

    private String url= "jdbc:mysql://localhost:3306/mydb";
    private String username= "root";
    private String password= "root";

    public Connection getConnection() throws Exception{
        return DriverManager.getConnection(url,username,password);
    }

    public void saveStudent(String name, int marks) throws Exception{

        String sql= "Insert into student(name,marks) values(?,?)";

        Connection conn= getConnection();
        PreparedStatement ps = conn.prepareStatement(sql);

        ps.setString(1,name);
        ps.setInt(2,marks);

        ps.executeUpdate();

        conn.close();
    }

    public void getStudents() throws Exception{

        String sql= "Select *from student";

        Connection conn = getConnection();
        PreparedStatement ps= conn.prepareStatement(sql);

        ResultSet rs= ps.executeQuery(sql);

        while(rs.next()){
            System.out.println(
                    rs.getInt("id")+" "+
                    rs.getString("name")+" "+
                    rs.getInt("marks")
            );
        }
        conn.close();
    }
}
